from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve as django_serve
from django.http import HttpResponse, FileResponse
import os
import mimetypes


def serve_react(request, path=''):
    """Serve the React index.html for all frontend routes."""
    index_path = os.path.join(settings.BASE_DIR, 'frontend_build', 'index.html')
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            content = f.read()
        return HttpResponse(content, content_type='text/html')
    return HttpResponse(
        '<h2>Frontend not built yet.</h2>'
        '<p>Run: <code>cd frontend && npm run build</code></p>',
        status=200
    )


def serve_asset(request, path):
    """Serve files from the frontend_build folder with correct MIME types."""
    file_path = os.path.join(settings.BASE_DIR, 'frontend_build', path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        mime_type, _ = mimetypes.guess_type(file_path)
        return FileResponse(open(file_path, 'rb'), content_type=mime_type or 'application/octet-stream')
    return HttpResponse(status=404)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    # Serve built React assets (JS, CSS, images) with correct MIME types
    re_path(r'^assets/(?P<path>.+)$', serve_asset),
    re_path(r'^plane-icon\.svg$', serve_asset, {'path': 'plane-icon.svg'}),
    # Catch-all: serve React SPA for all other routes
    re_path(r'^.*$', serve_react),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)


