import http from 'http';

http.get('http://localhost:5000/health', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Server Health Status:', data));
}).on('error', (err) => {
  console.error('Server Check Error:', err.message);
});
