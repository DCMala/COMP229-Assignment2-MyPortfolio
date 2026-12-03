import { afterEach, expect, test, vi } from 'vitest';
import { api, ApiError } from '../src/api';
afterEach(() => vi.unstubAllGlobals());
test('authenticated JSON request preserves method, token and body', async () => {
  const fetcher = vi.fn().mockResolvedValue({ok:true,json:async()=>({_id:'1'})}); vi.stubGlobal('fetch',fetcher);
  expect(await api('/projects',{method:'POST',token:'test-token',body:{title:'Test'}})).toEqual({_id:'1'});
  expect(fetcher).toHaveBeenCalledWith('/api/projects',expect.objectContaining({method:'POST',headers:{Authorization:'Bearer test-token','Content-Type':'application/json'},body:'{"title":"Test"}'}));
});
test('HTTP errors preserve server message and status', async () => {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:403,json:async()=>({error:'Admin required'})}));
  await expect(api('/projects')).rejects.toMatchObject({message:'Admin required',status:403});
});
test('network failures receive an actionable error', async () => {
  vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new TypeError('Network error')));
  await expect(api('/projects')).rejects.toBeInstanceOf(ApiError);
  await expect(api('/projects')).rejects.toMatchObject({status:0});
});
test('aborted requests retain AbortError', async () => {
  const error = new DOMException('Cancelled','AbortError'); vi.stubGlobal('fetch',vi.fn().mockRejectedValue(error));
  await expect(api('/projects')).rejects.toBe(error);
});
test('non-JSON responses produce an unexpected-response error', async () => {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,status:200,json:async()=>{throw new Error('html')}}));
  await expect(api('/projects')).rejects.toMatchObject({status:200,message:'The server returned an unexpected response.'});
});
