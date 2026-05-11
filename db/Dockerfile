FROM mariadb:10.11

ENV TZ="Africa/Cairo"

ENV MARIADB_ROOT_PASSWORD=rootpassword
ENV MARIADB_DATABASE=bank
ENV MARIADB_USER=user
ENV MARIADB_PASSWORD=123

COPY init.sql /docker-entrypoint-initdb.d/0-init.sql
COPY seed_bank_data.sql /docker-entrypoint-initdb.d/1-seed.sql

EXPOSE 3306