# მკითხავი — Deploy DigitalOcean Droplet-ზე

ეს გზამკვლევი აწყობს აპს droplet-ზე Docker Compose-ით (აპი + PostgreSQL) + nginx + TLS.

## 1. წინაპირობები
- DigitalOcean droplet (Ubuntu 24.04, მინ. 2GB RAM — Docker build-ისთვის).
- დომენი, რომლის A-ჩანაწერი droplet-ის IP-ზე მიუთითებს.
- Anthropic API key (ნამდვილი მკითხაობისთვის; მის გარეშე აპი mock-რეჟიმში მუშაობს).

## 2. droplet-ის მომზადება
```bash
ssh root@DROPLET_IP
apt update && apt upgrade -y
# Docker
curl -fsSL https://get.docker.com | sh
# nginx + certbot
apt install -y nginx certbot python3-certbot-nginx git
```

## 3. კოდის გადატანა
```bash
git clone <შენი-რეპო> /opt/mkitxavi   # ან scp-ით ატვირთე
cd /opt/mkitxavi
```

## 4. გარემოს ცვლადები
შექმენი `.env` (იხ. `.env.example`-ის production სექცია):
```bash
cat > .env <<'EOF'
POSTGRES_PASSWORD=<strong-random>
AUTH_SECRET=<openssl rand -base64 32>
ANTHROPIC_API_KEY=sk-ant-...
NOMINATIM_USER_AGENT=mkitxavi/1.0 (you@example.com)
READING_DELAY_SECONDS=180
DAILY_READING_LIMIT=1
VISION_MODEL=claude-sonnet-4-6
NARRATIVE_MODEL=claude-sonnet-4-6
EOF
```

## 5. გაშვება
```bash
docker compose up -d --build
docker compose logs -f app   # entrypoint თავად უშვებს migrate deploy + seed-ს
```
აპი ისმენს `127.0.0.1:3000`-ზე (გარეთ მხოლოდ nginx-ით).

## 6. nginx + TLS
```bash
cp deploy/nginx.conf /etc/nginx/sites-available/mkitxavi
# ჩაასწორე server_name შენს დომენზე
ln -s /etc/nginx/sites-available/mkitxavi /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d your-domain.ge -d www.your-domain.ge
```

## 7. განახლება
```bash
cd /opt/mkitxavi && git pull
docker compose up -d --build
```

## 8. ბექაფი (PostgreSQL)
```bash
# cron-ში ყოველდღე:
docker compose exec -T db pg_dump -U mkitxavi mkitxavi | gzip > /opt/backups/mkitxavi-$(date +\%F).sql.gz
```

## შენიშვნები
- `uploads` და `pgdata` Docker volume-ებშია — გადარჩება restart-ს.
- mock-რეჟიმი: თუ `ANTHROPIC_API_KEY` ცარიელია, აპი მუშაობს, მაგრამ ტექსტი mock-ია.
- prod-ში `READING_DELAY_SECONDS=180` და `DAILY_READING_LIMIT=1` (ღირებულების კონტროლი).
