# Security policy

Do not report vulnerabilities in public issues. Send a concise reproduction and impact assessment to the repository owner through GitHub's private security advisory flow.

The API requires distinct, high-entropy access and refresh JWT secrets. Online-payment webhooks are rejected until a checkout URL and a separate webhook secret are configured. Never commit `.env` files, gateway credentials, database exports, or customer data.
