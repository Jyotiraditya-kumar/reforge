FROM python:3.12-slim
RUN groupadd -g 1000 reforge && useradd -u 1000 -g reforge -m reforge
WORKDIR /code
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN mkdir -p /code/static/uploads /code/logs && \
    chown -R reforge:reforge /code
COPY --chown=reforge:reforge . .
USER reforge
EXPOSE 5050
CMD ["gunicorn", "wsgi:app", "--bind", "0.0.0.0:5050","--forwarded-allow-ips=0.0.0.0/0", "-w", "4", "--access-logfile", "-", "--error-logfile", "-"]