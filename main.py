import http.server
import socketserver

PORT = 8080
Handler = http.server.SimpleHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"Serving at port {PORT}")
    httpd.serve_forever()


'''
FastAPI版本
# main.py (FastAPI版本)
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

app = FastAPI()

# 挂载静态文件目录
app.mount("/js", StaticFiles(directory="js"), name="js")
app.mount("/css", StaticFiles(directory="css"), name="css")
app.mount("/images", StaticFiles(directory="images"), name="images")

@app.get("/{file_path:path}")
async def serve_file(file_path: str = ""):
    # 处理根路径请求
    if file_path == "":
        file_path = "index.html"
    
    # 检查文件是否存在
    if os.path.exists(file_path):
        return FileResponse(file_path)
    else:
        # 尝试作为HTML文件
        if not file_path.endswith(".html"):
            potential_path = file_path + ".html"
            if os.path.exists(potential_path):
                return FileResponse(potential_path)
    
    # 返回404页面或默认页面
    if os.path.exists("404.html"):
        return FileResponse("404.html", status_code=404)
    raise HTTPException(status_code=404, detail="File not found")
'''