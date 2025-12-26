// API Base URL
const API_URL = 'http://localhost:5014/api/documents';

// State
let uploadedFiles = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupDropZone();
    setupEnterKey();
    checkQdrantStatus();
});

// Drop Zone Setup
function setupDropZone() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');

    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('bg-blue-200');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('bg-blue-200');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('bg-blue-200');
        const files = e.dataTransfer.files;
        if (files.length > 0) handleFileUpload(files[0]);
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handleFileUpload(e.target.files[0]);
    });
}

// Enter Key to Ask
function setupEnterKey() {
    document.getElementById('questionInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') askQuestion();
    });
}

// Check Qdrant Connection
async function checkQdrantStatus() {
    try {
        const response = await fetch(`${API_URL}/health/qdrant`);
        const data = await response.json();

        if (data.status === 'Connected') {
            document.getElementById('qdrantStatus').innerHTML =
                '<span class="text-green-600">Connected</span>';
            updateChunkCount();
        } else {
            document.getElementById('qdrantStatus').innerHTML =
                '<span class="text-red-600">Disconnected</span>';
        }
    } catch (error) {
        document.getElementById('qdrantStatus').innerHTML =
            '<span class="text-red-600">API Offline</span>';
    }
}

// Update Chunk Count
async function updateChunkCount() {
    try {
        const response = await fetch('http://localhost:6333/collections/documents');
        const data = await response.json();
        document.getElementById('totalChunks').textContent = data.result.points_count || 0;
    } catch (error) {
        console.error('Error fetching chunk count:', error);
    }
}

// Handle File Upload
async function handleFileUpload(file) {
    if (!file.name.endsWith('.pdf')) {
        showToast('Please upload a PDF file', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    // Show progress
    const progressDiv = document.getElementById('uploadProgress');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');

    progressDiv.classList.remove('hidden');
    progressText.textContent = 'Uploading and processing...';
    progressBar.style.width = '30%';

    try {
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            body: formData
        });

        progressBar.style.width = '70%';
        progressText.textContent = 'Generating embeddings...';

        const result = await response.json();

        progressBar.style.width = '100%';
        progressText.textContent = 'Complete!';

        // Add to uploaded files list
        uploadedFiles.push({
            name: file.name,
            chunks: result.chunksStored,
            time: new Date().toLocaleTimeString()
        });

        updateFilesList();
        updateChunkCount();

        showToast(`✓ Uploaded! ${result.chunksStored} chunks stored`, 'success');

        // Reset progress after 2 seconds
        setTimeout(() => {
            progressDiv.classList.add('hidden');
            progressBar.style.width = '0%';
        }, 2000);

    } catch (error) {
        console.error('Upload error:', error);
        showToast('Upload failed. Is the API running?', 'error');
        progressDiv.classList.add('hidden');
    }
}

// Update Files List
function updateFilesList() {
    const filesList = document.getElementById('filesList');

    if (uploadedFiles.length === 0) {
        filesList.innerHTML = '<p class="text-gray-400 text-sm italic">No files uploaded yet</p>';
        return;
    }

    filesList.innerHTML = uploadedFiles.slice(-5).reverse().map(file => `
        <div class="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
            <div class="flex items-center">
                <i class="fas fa-file-pdf text-red-500 mr-3"></i>
                <div>
                    <p class="font-medium text-sm">${file.name}</p>
                    <p class="text-xs text-gray-500">${file.chunks} chunks • ${file.time}</p>
                </div>
            </div>
            <i class="fas fa-check-circle text-green-500"></i>
        </div>
    `).join('');
}

// Ask Question
async function askQuestion() {
    const questionInput = document.getElementById('questionInput');
    const question = questionInput.value.trim();

    if (!question) {
        showToast('Please enter a question', 'error');
        return;
    }

    // Show loading
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('answerSection').classList.add('hidden');

    try {
        const response = await fetch(`${API_URL}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });

        const result = await response.json();

        // Hide loading
        document.getElementById('loading').classList.add('hidden');

        // Show answer
        document.getElementById('answerSection').classList.remove('hidden');
        document.getElementById('answerText').textContent = result.answer;
        document.getElementById('sourceCount').textContent = result.relevantChunks;

        // Show sources
        const sourcesDiv = document.getElementById('sources');
        sourcesDiv.innerHTML = result.sources.map((source, index) => `
            <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-purple-500">
                <div class="flex justify-between items-start mb-2">
                    <span class="font-semibold text-sm text-purple-700">
                        <i class="fas fa-file-pdf mr-1"></i> ${source.filename}
                    </span>
                    <span class="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                        ${(source.score * 100).toFixed(0)}% match
                    </span>
                </div>
                <p class="text-sm text-gray-700 leading-relaxed">${source.text.substring(0, 200)}${source.text.length > 200 ? '...' : ''}</p>
            </div>
        `).join('');

    } catch (error) {
        console.error('Ask error:', error);
        document.getElementById('loading').classList.add('hidden');
        showToast('Failed to get answer. Is the API running?', 'error');
    }
}

// Set Question from Quick Action
function setQuestion(text) {
    document.getElementById('questionInput').value = text;
    document.getElementById('questionInput').focus();
}

// Copy Answer
function copyAnswer() {
    const answerText = document.getElementById('answerText').textContent;
    navigator.clipboard.writeText(answerText);
    showToast('Answer copied to clipboard!', 'success');
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');

    toastMessage.textContent = message;

    if (type === 'success') {
        toastIcon.className = 'fas fa-check-circle mr-3 text-xl text-green-400';
    } else {
        toastIcon.className = 'fas fa-exclamation-circle mr-3 text-xl text-red-400';
    }

    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
