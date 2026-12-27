"""Google Flow sayfasından gönderilen resimleri klasöre yazar (yalnız bu bilgisayar, 127.0.0.1:5531).
Çalıştır: python tools/flow_recv.py <çıktı klasörü>"""
import http.server, os, re, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)


class H(http.server.BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', 'https://flow.google.com')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Private-Network', 'true')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_POST(self):
        name = os.path.basename(re.sub(r'[^a-zA-Z0-9_.-]', '', self.path.split('name=')[-1])[:60])
        n = int(self.headers.get('Content-Length', 0))
        if self.headers.get('Origin') != 'https://flow.google.com' or not name.endswith('.jpg') or n > 20_000_000:
            self.send_response(403); self.end_headers(); return
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(self.rfile.read(n))
        self.send_response(200); self.cors(); self.end_headers(); self.wfile.write(b'ok')


http.server.HTTPServer(('127.0.0.1', 5531), H).serve_forever()
