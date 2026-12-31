const esbuild=require('esbuild')
for(const name of ['client','signin']){
 esbuild.buildSync({absWorkingDir:__dirname,entryPoints:[name+'.mjs'],outfile:name+'.js',bundle:true,format:'iife',globalName:name==='client'?'NadirFirebase':undefined,target:'es2020',minify:true,legalComments:'inline'})
}
