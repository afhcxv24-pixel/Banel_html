# index.py - ملف بسيط لخدمة ملفات HTML
from http.server import HTTPServer, SimpleHTTPRequestHandler
import os

# التأكد من أننا في المسار الصحيح
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=".", **kwargs)

def app(environ, start_response):
    """دالة Vercel Serverless"""
    path = environ.get('PATH_INFO', '')
    if path == '/':
        path = '/index.html'
    
    try:
        with open(path[1:], 'rb') as f:
            content = f.read()
        start_response('200 OK', [('Content-Type', 'text/html; charset=utf-8')])
        return [content]
    except:
        start_response('404 Not Found', [('Content-Type', 'text/plain; charset=utf-8')])
        return [b'File not found']

# للتشغيل المحلي
if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 8080), Handler)
    print("✅ خادم STRAVEX يعمل على http://localhost:8080")
    server.serve_forever()
