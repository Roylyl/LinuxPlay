'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(require.resolve('../src/main.cjs'),'utf8');
const defaults=source.match(/^const defaults=.*;$/m)[0];
const storage=source.slice(source.indexOf('function save('),source.indexOf('function send('));
for(const wirelessMode of ['hotspot','lan'])test(`legacy USB settings migrate to wireless ${wirelessMode} without losing preferences`,()=>{
 const saved={connectionType:'wired',targetUsb:'old-device',lastUsb:'old-device',autoStartUsb:true,wirelessMode,
  ssid:'Fixture hotspot',password:'fixture-hotspot',channel:11,networkInterface:'hotspot0',lanSsid:'Fixture LAN',lanPassword:'fixture-lan',lanChannel:36,lanNetworkInterface:'eth0',lanAccessPointMac:'02:00:00:00:00:01',
  targetBluetooth:'02:00:00:00:00:02',lastBluetooth:'02:00:00:00:00:02',autoReconnect:true,mediaVolume:0.5,wheelAsKnob:false};
 const {connectionType,targetUsb,lastUsb,autoStartUsb,...wirelessPreferences}=saved;
 const files=new Map([['/fixture/settings.dpapi',JSON.stringify(saved)]]);
 const context={path,dataDir:'/fixture',diagnostics:[],fs:{mkdirSync(){},readFileSync(file){if(!files.has(file))throw Error('missing fixture');return files.get(file)},writeFileSync(file,data){files.set(file,data)},renameSync(from,to){files.set(to,files.get(from));files.delete(from)}},safeStorage:{decryptString:value=>value,encryptString:value=>value}};
 vm.createContext(context);vm.runInContext(defaults+'\nlet settings={...defaults};\n'+storage+'\nload();',context);
 const result=JSON.parse(files.get('/fixture/settings.dpapi'));
 for(const [key,value] of Object.entries(wirelessPreferences))assert.equal(result[key],value,key);
 for(const key of [ 'connectionType','targetUsb','lastUsb','autoStartUsb'])assert.equal(Object.hasOwn(result,key),false,key);
});
