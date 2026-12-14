# jwt_tool (ticarpi/jwt_tool, GPL-3.0) num commit fixado, para a aula 3.4.
# Python 3.13: com o 3.14 o jwt_tool não grava a própria configuração (configparser mais rígido) e quebra.
FROM python:3.13.14-slim-trixie@sha256:9662417aace5ae7b8e2609cce472b72a8958e134ba372808abe9cc1a0c0125e6
ARG COMMIT=3bc7407cf2222d6a821dcc19c776e5a1b1cb9a9b
COPY requisitos.txt /tmp/requisitos.txt
RUN pip install --no-cache-dir --disable-pip-version-check --root-user-action=ignore --require-hashes --no-deps -r /tmp/requisitos.txt
ADD https://github.com/ticarpi/jwt_tool/archive/${COMMIT}.tar.gz /tmp/jwt_tool.tar.gz
RUN useradd -m -u 1000 aluno \
 && echo "9ba64c43d965b3e5119807354abbb50cd40212a8a41c5fef873875e87d72d76d  /tmp/jwt_tool.tar.gz" | sha256sum -c --quiet - \
 && mkdir /opt/jwt_tool && tar -xzf /tmp/jwt_tool.tar.gz -C /opt/jwt_tool --strip-components=1 && rm /tmp/jwt_tool.tar.gz
USER aluno
# Na primeira vez o jwt_tool só cria a configuração e as chaves dele e sai; fica feito aqui.
RUN python3 /opt/jwt_tool/jwt_tool.py eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhIjoiYiJ9.AAAA </dev/null >/dev/null 2>&1; \
    grep -q argvals ~/.jwt_tool/jwtconf.ini
WORKDIR /trabalho
ENTRYPOINT ["python3", "/opt/jwt_tool/jwt_tool.py"]
