FROM python:3.13-alpine
WORKDIR /amt
COPY index.html .
RUN test -s index.html
CMD ["python", "-m", "http.server", "8000"]
