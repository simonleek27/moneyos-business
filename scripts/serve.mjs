import { createServer } from 'node:http';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mime, publicFiles, readHeaders, readPublicFile } from './site.mjs';

export async function createPreviewServer() {
  const securityHeaders = await readHeaders();

  return createServer(async (request, response) => {
    const reply = (status, contents, type = 'text/plain; charset=utf-8', extra = {}) => {
      response.writeHead(status, { ...securityHeaders, ...extra, 'Content-Type': type });
      response.end(request.method === 'HEAD' ? undefined : contents);
    };

    if (!['GET', 'HEAD'].includes(request.method)) {
      reply(405, 'Method not allowed', undefined, { Allow: 'GET, HEAD' });
      return;
    }

    const path = request.url.split('?')[0];
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (!publicFiles.includes(file)) {
      reply(404, 'Not found');
      return;
    }

    try {
      reply(200, await readPublicFile(file), mime[extname(file)]);
    } catch (error) {
      if (error.code === 'ENOENT') reply(404, 'Not found');
      else reply(500, 'Preview configuration error');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await createPreviewServer();
  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log(`Local preview: http://127.0.0.1:${server.address().port}`);
  });
}
