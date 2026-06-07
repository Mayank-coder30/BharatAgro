const http = require('http');

const data = JSON.stringify({
  amount: 100,
  paymentMethod: 'card',
  cartItems: []
});

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/orders/create',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    // Add fake auth_token if possible, but we don't have it.
  }
}, res => {
  let responseBody = '';
  res.on('data', chunk => responseBody += chunk);
  res.on('end', () => console.log('Status:', res.statusCode, 'Body:', responseBody));
});

req.on('error', e => console.error(e));
req.write(data);
req.end();
