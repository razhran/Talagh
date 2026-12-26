const DB_NAME='vocablab-personal-v1',VERSION=1,STORE_NAMES=['words','progress','days','attempts','meta'];
let connection;
export async function openDB(){if(connection)return connection;connection=await new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,VERSION);req.onupgradeneeded=()=>{const db=req.result;for(const name of STORE_NAMES)if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return connection;}
export async function all(store){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(store).objectStore(store).getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function get(store,id){const db=await openDB();return new Promise((resolve,reject)=>{const req=db.transaction(store).objectStore(store).get(id);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function put(store,obj){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(obj);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export async function remove(store,id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export async function bulkPut(store,objects){if(!objects.length)return;const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');for(const obj of objects)tx.objectStore(store).put(obj);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export async function clearAll(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAMES,'readwrite');for(const store of STORE_NAMES)tx.objectStore(store).clear();tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export async function replaceAll(data){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAMES,'readwrite');for(const store of STORE_NAMES){tx.objectStore(store).clear();for(const obj of data[store]||[])tx.objectStore(store).put(obj);}tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export {STORE_NAMES};

// Atomic completion: daily record, progress and attempts either all commit or none do.
export async function commitLearning({day,progress=[],attempts=[],meta=[],removeMeta=[]}){
 const db=await openDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['days','progress','attempts','meta'],'readwrite');
  if(day)tx.objectStore('days').put(day);
  for(const p of progress)tx.objectStore('progress').put(p);
  for(const a of attempts)tx.objectStore('attempts').put(a);
  for(const m of meta)tx.objectStore('meta').put(m);
  for(const id of removeMeta)tx.objectStore('meta').delete(id);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'));
 });
}
