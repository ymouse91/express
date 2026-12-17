importScripts('engine.js')
onmessage=e=>postMessage(solve(e.data)?.[0])
