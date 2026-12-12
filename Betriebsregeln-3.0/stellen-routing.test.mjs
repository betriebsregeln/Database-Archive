import test from 'node:test';
import assert from 'node:assert/strict';
import {route,makeWorker} from './stellen-routing.mjs';
test('kurze URL und alte Adressen führen auf genau dieselbe Stellenseite',()=>{
 assert.deepEqual(route(new URL('https://example.test/bs4332')),{asset:'/stelle.html'});
 assert.deepEqual(route(new URL('https://example.test/stelle?id=bs4332&typ=dv')),{redirect:'/bs4332?typ=dv'});
 assert.deepEqual(route(new URL('https://example.test/stelle.html?id=bs4332')),{redirect:'/bs4332'});
 assert.deepEqual(route(new URL('https://example.test/bs4332/')),{redirect:'/bs4332'});
 assert.deepEqual(route(new URL('https://example.test/vorschlagen')),{asset:'/vorschlagen.html'});
});
test('Worker gibt echte Stellenseite aus und bewahrt Großdatei-Endpunkte',async()=>{
 const w=makeWorker({'/stelle.html':['text/html',btoa('Stelle')],'/daten.json.gz':['application/gzip',btoa('data')]});
 assert.equal(await w.fetch(new Request('https://example.test/bs4332')).text(),'Stelle');
 assert.equal(w.fetch(new Request('https://example.test/stelle?id=bs4332')).headers.get('location'),'https://example.test/bs4332');
 assert.equal(await w.fetch(new Request('https://example.test/daten.json.gz')).text(),'data');
 assert.equal(w.fetch(new Request('https://example.test/unknown')).status,404);
});
