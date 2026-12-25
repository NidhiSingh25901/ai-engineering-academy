FROM python:3.12-slim
WORKDIR /app
COPY requirements-api.txt .
RUN pip install --no-cache-dir -r requirements-api.txt
COPY core.py data.json app.py web.html ./
RUN useradd -r -u 10001 apprentice
USER apprentice
EXPOSE 8000
# Run locally with -p 127.0.0.1:8000:8000 only. Demo identity is not production auth.
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000"]
