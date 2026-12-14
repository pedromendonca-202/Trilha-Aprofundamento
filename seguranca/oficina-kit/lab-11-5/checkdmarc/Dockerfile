# checkdmarc 6.0.4 (já segue a RFC 9989), com as dependências presas por hash em requisitos.txt.
FROM python:3.13.9-slim-trixie@sha256:326df678c20c78d465db501563f3492d17c42a4afe33a1f2bf5406a1d56b0e86
COPY requisitos.txt /tmp/
RUN pip install --no-cache-dir --no-deps --only-binary :all: --require-hashes -r /tmp/requisitos.txt
USER nobody
ENTRYPOINT ["checkdmarc"]
