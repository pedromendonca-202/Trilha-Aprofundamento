# hashcat em modo CPU (PoCL) para a aula 3.3. Pacotes do Debian forky numa data fixa (snapshot.debian.org),
# porque o hashcat 8.1.0, que conhece o argon2 (modo 34000), só está lá, pronto para amd64 e arm64.
FROM debian:forky-20261123-slim@sha256:d337dc50fa1d5493005d8356c64244e64ec221f72204033e93a62845f2358b05
RUN set -eu; rm -f /etc/apt/sources.list.d/*; \
    echo 'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/20261212T000000Z forky main' > /etc/apt/sources.list; \
    apt-get -o Acquire::Retries=5 update -q; \
    apt-get -o Acquire::Retries=5 install -yq --no-install-recommends --allow-downgrades hashcat=8.1.0+ds1-1 pocl-opencl-icd ocl-icd-libopencl1; \
    rm -rf /var/lib/apt/lists/*; \
    useradd -m -u 1000 aluno; \
    install -d -o aluno -g aluno /home/aluno/.local /home/aluno/.local/share /home/aluno/.local/share/hashcat /home/aluno/.cache; \
    printf '#!/bin/sh\nexec /usr/bin/hashcat --potfile-path=/trabalho/hashcat.potfile "$@"\n' > /usr/local/bin/hashcat; \
    chmod 755 /usr/local/bin/hashcat; \
    echo 'PS1="senhas (sem rede) \w \$ "' >> /home/aluno/.bashrc
USER aluno
WORKDIR /trabalho
CMD ["bash"]
