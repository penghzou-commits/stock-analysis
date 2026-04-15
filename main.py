"""
智选股 - A股多维度选股分析平台
FastAPI 后端服务，用于托管静态前端页面
"""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse

app = FastAPI(title="智选股 - A股多维度选股分析平台")


@app.get("/")
async def root():
    """根路径重定向到静态页面"""
    return RedirectResponse(url="/static/index.html")


# 挂载静态文件目录（必须放在最后，避免与其他路由冲突）
app.mount("/static", StaticFiles(directory="static", html=True), name="static")
