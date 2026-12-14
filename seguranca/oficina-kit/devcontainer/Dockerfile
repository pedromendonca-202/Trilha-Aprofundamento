# A caixa da oficina em contêiner, para quem não consegue rodar a VM (leia o README.md desta pasta).
# Instala exatamente o que o cloud-init.yaml instala na VM: o mesmo caixa/provisionar.sh.
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391

COPY caixa/provisionar.sh /opt/oficina/provisionar.sh
RUN apt-get update -q && apt-get install -yq --no-install-recommends sudo \
 && echo 'ubuntu ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/ubuntu \
 && bash /opt/oficina/provisionar.sh conteiner

COPY devcontainer/entrada.sh /opt/oficina/entrada.sh
RUN chmod 755 /opt/oficina/entrada.sh

ENTRYPOINT ["/opt/oficina/entrada.sh"]
