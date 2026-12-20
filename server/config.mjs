export const APP_VERSION='1.0.0';
export function configuredPort(value=process.env.PORT||'8000'){
 const port=Number(value);
 if(!/^\d+$/.test(String(value))||!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
 return port;
}
export function supportedNode(version=process.versions.node){
 const [major,minor]=version.split('.').map(Number);
 return major>22||(major===22&&minor>=13);
}
