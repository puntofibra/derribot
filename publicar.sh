#!/bin/sh
# Sube la versión: ./publicar.sh 9
V=$1
sed -i "s/manos.js?v=[0-9]*/manos.js?v=$V/; s/fisica.js?v=[0-9]*/fisica.js?v=$V/; s/niveles.js?v=[0-9]*/niveles.js?v=$V/; s/cuenta.js?v=[0-9]*/cuenta.js?v=$V/; s/const VERSION = '[0-9]*'/const VERSION = '$V'/" index.html
sed -i "s/cuenta.js?v=[0-9]*/cuenta.js?v=$V/; s/const VERSION = '[0-9]*'/const VERSION = '$V'/" mando.html
sed -i "s/cuenta.js?v=[0-9]*/cuenta.js?v=$V/; s/manos.js?v=[0-9]*/manos.js?v=$V/" camara.html
sed -i "s/derribot-v[0-9]*/derribot-v$V/" sw.js
echo "{\"v\":\"$V\"}" > version.json
