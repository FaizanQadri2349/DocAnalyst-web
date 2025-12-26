# DocAnalyst Frontend

Beautiful frontend for your RAG-powered document analysis API.

## Features

✅ Drag & Drop PDF Upload
✅ Real-time Progress Tracking
✅ AI-Powered Q&A with Sources
✅ Source Attribution with Scores
✅ Responsive Design
✅ Toast Notifications
✅ Qdrant Connection Status

## How to Run

### Option 1: Simple HTTP Server (Python)
```bash
cd D:\Faizan\Projects\DocAnalyst.Web
python -m http.server 8080
```

Then open: **http://localhost:8080**

### Option 2: Live Server (VS Code)
1. Install "Live Server" extension
2. Right-click `index.html`
3. Click "Open with Live Server"

### Option 3: Direct File
Just double-click `index.html` (but API calls may not work due to CORS)

## Requirements

**API Must Be Running:**
```bash
cd D:\Faizan\Projects\DocAnalyst.API
dotnet run --project DocAnalyst.API
```

API should be at: `http://localhost:5014`

## Enable CORS in API

Add this to your `Program.cs` before `var app = builder.Build();`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});
```

And after `var app = builder.Build();`:

```csharp
app.UseCors("AllowAll");
```

## Usage

1. **Upload PDFs**: Drag & drop or click to browse
2. **Wait for Processing**: Progress bar shows status
3. **Ask Questions**: Type your question and press Enter
4. **View Sources**: See which PDF provided each answer

## Tech Stack

- HTML5
- TailwindCSS
- Vanilla JavaScript
- Font Awesome Icons

## Screenshots

The UI includes:
- Modern gradient background
- Clean card-based layout
- Real-time status indicators
- Smooth animations
- Mobile-responsive design

Enjoy! 🚀
