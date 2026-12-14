# A "vps" da 11.2 em contêiner: uma Ubuntu 24.04 com systemd, do jeito que um provedor entrega. Frouxa de propósito.
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update -q && apt-get install -yq --no-install-recommends \
      systemd systemd-sysv systemd-resolved dbus openssh-server sudo ufw iproute2 iptables kmod lsof \
      ca-certificates curl nano less procps unattended-upgrades apt-utils \
 && rm -rf /var/lib/apt/lists/* \
 && rm -f /usr/sbin/policy-rc.d /etc/ssh/ssh_host_* /lib/systemd/system/multi-user.target.wants/getty.target \
 && systemctl mask systemd-udevd.service systemd-modules-load.service systemd-logind.service getty.target console-getty.service \
      apt-daily.timer apt-daily-upgrade.timer >/dev/null 2>&1
# (o policy-rc.d da imagem base impediria os serviços instalados depois de ligar)
# Como na imagem de muito provedor: o usuário inicial com sudo sem senha, e a senha aceita no SSH.
RUN id ubuntu >/dev/null 2>&1 || useradd -m -s /bin/bash ubuntu; usermod -aG sudo ubuntu \
 && echo 'ubuntu ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/90-ubuntu \
 && printf 'PasswordAuthentication yes\nPermitRootLogin yes\n' > /etc/ssh/sshd_config.d/50-provedor.conf \
 && printf '[Unit]\nDescription=Chaves do servidor SSH\nBefore=ssh.service ssh.socket\nConditionPathExists=!/etc/ssh/ssh_host_ed25519_key\n[Service]\nType=oneshot\nExecStart=/usr/bin/ssh-keygen -A\n[Install]\nWantedBy=multi-user.target\n' > /etc/systemd/system/chaves-ssh.service \
 && systemctl enable chaves-ssh.service ssh.service >/dev/null 2>&1 && systemctl disable ssh.socket >/dev/null 2>&1 \
 && rm -f /etc/systemd/system/ssh.service.requires/ssh.socket
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
