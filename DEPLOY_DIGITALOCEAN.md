# Digital Ocean App Platform Deployment Guide

## Prerequisites
- Digital Ocean account
- Git repository (GitHub/GitLab/Bitbucket)
- Domain pointed to Digital Ocean

## Option A: Using Digital Ocean App Platform (Recommended)

### 1. Push to Git Repository
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

### 2. Create App in Digital Ocean
1. Go to [Digital Ocean Console](https://cloud.digitalocean.com/apps)
2. Click "Create App"
3. Select your Git repository
4. Choose branch: `main`
5. Click "Next"

### 3. Configure Build Settings
- **Build Command**: `pnpm run build`
- **Run Command**: `pnpm start`
- **HTTP Port**: `3000`

### 4. Add Environment Variables
```
NEXT_PUBLIC_SALEOR_API_URL=https://store-sy5rs4x0.saleor.cloud/graphql/
NEXT_PUBLIC_STOREFRONT_URL=https://printparty.co.za
NEXT_PUBLIC_DEFAULT_CHANNEL=default-channel
NODE_ENV=production
```

### 5. Configure Domain
- Add custom domain: `printparty.co.za`
- Update DNS records as instructed

### 6. Deploy
Click "Create Resources" - Digital Ocean will:
- Build your app
- Deploy to their infrastructure
- Set up automatic deployments on git push

---

## Option B: Using Digital Ocean Droplet (Manual)

### 1. Create Droplet
1. Create Ubuntu 22.04 droplet
2. Choose plan (minimum $6/month - 1GB RAM)
3. Add SSH key
4. Create droplet

### 2. Connect to Droplet
```bash
ssh root@your-droplet-ip
```

### 3. Install Node.js & pnpm
```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PM2 for process management
npm install -g pm2
```

### 4. Clone Your Repository
```bash
cd /var/www
git clone https://github.com/yourusername/storefront.git
cd storefront
```

### 5. Configure Environment
```bash
nano .env
# Add your environment variables
```

### 6. Build and Start
```bash
pnpm install
pnpm run build
pm2 start "pnpm start" --name partyprint
pm2 startup
pm2 save
```

### 7. Install Nginx as Reverse Proxy
```bash
apt-get install nginx

# Create nginx config
nano /etc/nginx/sites-available/printparty.co.za
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name printparty.co.za www.printparty.co.za;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/printparty.co.za /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 8. Install SSL Certificate
```bash
apt-get install certbot python3-certbot-nginx
certbot --nginx -d printparty.co.za -d www.printparty.co.za
```

---

## Option C: Using Docker on Digital Ocean

### 1. Use Existing Dockerfile
The project already has a Dockerfile. Build and deploy:

```bash
# On your droplet
docker build -t partyprint-storefront .
docker run -d -p 3000:3000 \
  -e NEXT_PUBLIC_SALEOR_API_URL=https://store-sy5rs4x0.saleor.cloud/graphql/ \
  -e NEXT_PUBLIC_STOREFRONT_URL=https://printparty.co.za \
  -e NEXT_PUBLIC_DEFAULT_CHANNEL=default-channel \
  --name partyprint \
  partyprint-storefront
```

---

## Recommended: Digital Ocean App Platform

**Pros:**
- Automatic deployments from Git
- Managed infrastructure
- Auto-scaling
- Built-in SSL
- No server management

**Cost:** ~$12/month (Basic plan)

**Setup Time:** 10 minutes

This is the easiest and most maintainable option!

---

## DNS Configuration

Point your domain to Digital Ocean:

1. In your domain registrar (where you bought printparty.co.za):
2. Update nameservers to Digital Ocean:
   - `ns1.digitalocean.com`
   - `ns2.digitalocean.com`
   - `ns3.digitalocean.com`

3. In Digital Ocean Networking:
   - Add domain: `printparty.co.za`
   - Create A record pointing to your app/droplet IP
   - Create A record for `www` subdomain

---

## Deployment Checklist

- [ ] Push code to Git repository
- [ ] Choose deployment method (App Platform recommended)
- [ ] Set up environment variables
- [ ] Configure domain DNS
- [ ] Deploy application
- [ ] Test the deployment
- [ ] Configure SSL certificate
- [ ] Set up automatic backups (in Digital Ocean)

---

## Support

For Digital Ocean specific issues:
- [Digital Ocean Docs](https://docs.digitalocean.com/)
- [App Platform Guide](https://docs.digitalocean.com/products/app-platform/)
- [Community Forums](https://www.digitalocean.com/community)
