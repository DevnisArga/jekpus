import React, { useMemo } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS, RADIUS } from '../constants/theme';

export default function GojekMapView({
  pickup,
  destination,
  driverLocation,
  nearbyDrivers,
  userLocation,      // { lat, lng } posisi GPS HP user
  status,
  height,
  showCardOverlay,
  interactive,
}) {
  const safeNearby     = nearbyDrivers || [];
  const safeHeight     = height || 240;
  const safeOverlay    = showCardOverlay !== false;
  const safeInteractive = interactive !== false;
  const safeStatus     = status || '';

  const htmlContent = useMemo(() => {
    // Prioritas center: pickup > userLocation (GPS HP) > driverLocation > default Lampung
    const cLat = (pickup && pickup.lat)         ? pickup.lat
               : (userLocation && userLocation.lat) ? userLocation.lat
               : (driverLocation && driverLocation.lat) ? driverLocation.lat
               : -5.3971; // Default: Lampung (Bandar Lampung)
    const cLng = (pickup && pickup.lng)         ? pickup.lng
               : (userLocation && userLocation.lng) ? userLocation.lng
               : (driverLocation && driverLocation.lng) ? driverLocation.lng
               : 105.2668; // Default: Lampung

    // Hitung posisi driver di rute
    var dvLat = cLat;
    var dvLng = cLng;
    if (pickup && destination && pickup.lat && destination.lat) {
      var midLat = (pickup.lat + destination.lat) / 2 + 0.0006;
      var midLng = (pickup.lng + destination.lng) / 2 - 0.0004;
      if (safeStatus === 'DITERIMA')               { dvLat = pickup.lat + 0.001; dvLng = pickup.lng - 0.001; }
      else if (safeStatus === 'DI_TITIK_JEMPUT')   { dvLat = pickup.lat; dvLng = pickup.lng; }
      else if (safeStatus === 'SAMPAI' || safeStatus === 'SELESAI') { dvLat = destination.lat; dvLng = destination.lng; }
      else                                          { dvLat = midLat; dvLng = midLng; }
    } else if (driverLocation && driverLocation.lat) {
      dvLat = driverLocation.lat;
      dvLng = driverLocation.lng;
    }

    const pickupJson  = pickup      ? JSON.stringify(pickup)      : 'null';
    const destJson    = destination ? JSON.stringify(destination) : 'null';
    const nearbyJson  = JSON.stringify(safeNearby);
    const userLocJson = userLocation ? JSON.stringify(userLocation) : 'null';
    const hasRoute    = !!(pickup && destination && pickup.lat && destination.lat);

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"/>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%;background:#e8f0ee}
.pin-pickup{background:#1F8A82;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(31,138,130,.5)}
.pin-pickup-inner{width:8px;height:8px;background:#fff;border-radius:50%;transform:rotate(45deg);margin:7px auto 0}
.pin-dest{background:#F26B4B;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 3px 10px rgba(242,107,75,.5)}
.pin-dest-inner{width:8px;height:8px;background:#fff;border-radius:50%;transform:rotate(45deg);margin:7px auto 0}
.pin-driver{width:34px;height:34px;background:#fff;border:2.5px solid #1F8A82;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:17px;animation:pulse 1.8s infinite}
.pin-nearby{width:28px;height:28px;background:#FEF3D9;border:2px solid #F9B233;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px}
.pin-user{width:20px;height:20px;background:#2563EB;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 4px rgba(37,99,235,.25),0 2px 8px rgba(0,0,0,.3);animation:userPulse 2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(31,138,130,.6)}70%{box-shadow:0 0 0 10px rgba(31,138,130,0)}100%{box-shadow:0 0 0 0 rgba(31,138,130,0)}}
@keyframes userPulse{0%{box-shadow:0 0 0 4px rgba(37,99,235,.4)}50%{box-shadow:0 0 0 10px rgba(37,99,235,0)}100%{box-shadow:0 0 0 4px rgba(37,99,235,.4)}}
.lbl{background:#12254A;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:10px;white-space:nowrap;box-shadow:0 2px 5px rgba(0,0,0,.25)}
.leaflet-tooltip{background:transparent!important;border:none!important;box-shadow:none!important;padding:0!important}
.leaflet-tooltip::before{display:none!important}
.offline-box{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;background:#e8f4f3;gap:10px}
</style>
</head>
<body>
<div id="map"></div>
<script>
function showOffline(){
  document.getElementById('map').innerHTML='<div class="offline-box"><div style="font-size:44px">🗺️</div><div style="font-size:14px;font-weight:700;color:#1F8A82">Peta Offline</div><div style="font-size:11px;color:#5B6B80;text-align:center;padding:0 20px">Sambungkan HP ke internet untuk memuat peta</div></div>';
}

function initMap(){
  if(typeof L==='undefined'){showOffline();return;}

  var pickup    = ${pickupJson};
  var dest      = ${destJson};
  var nearby    = ${nearbyJson};
  var userLoc   = ${userLocJson};
  var dvLat     = ${dvLat};
  var dvLng     = ${dvLng};
  var hasRoute  = ${hasRoute ? 'true' : 'false'};
  var centerLat = ${cLat};
  var centerLng = ${cLng};

  var map = L.map('map',{
    zoomControl:${safeInteractive ? 'true' : 'false'},
    dragging:${safeInteractive ? 'true' : 'false'},
    touchZoom:${safeInteractive ? 'true' : 'false'},
    scrollWheelZoom:false,
    attributionControl:false
  }).setView([centerLat, centerLng], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);

  var bounds = [];

  function mkPickup(){return L.divIcon({className:'cpin',html:'<div class="pin-pickup"><div class="pin-pickup-inner"></div></div>',iconSize:[28,38],iconAnchor:[14,38]});}
  function mkDest(){return L.divIcon({className:'cpin',html:'<div class="pin-dest"><div class="pin-dest-inner"></div></div>',iconSize:[28,38],iconAnchor:[14,38]});}
  function mkDriver(){return L.divIcon({className:'cpin',html:'<div class="pin-driver">🛵</div>',iconSize:[34,34],iconAnchor:[17,17]});}
  function mkNearby(){return L.divIcon({className:'cpin',html:'<div class="pin-nearby">🛵</div>',iconSize:[28,28],iconAnchor:[14,14]});}
  function mkUser(){return L.divIcon({className:'cpin',html:'<div class="pin-user"></div>',iconSize:[20,20],iconAnchor:[10,10]});}

  // 🔵 Titik lokasi user (GPS HP)
  if(userLoc && userLoc.lat && userLoc.lng){
    L.marker([userLoc.lat, userLoc.lng],{icon:mkUser()}).addTo(map)
      .bindTooltip('<span class="lbl" style="background:#2563EB">📍 Lokasi Kamu</span>',{permanent:true,direction:'top',offset:[0,-14]});
    if(!pickup) bounds.push([userLoc.lat, userLoc.lng]);
  }

  if(pickup && pickup.lat && pickup.lng){
    L.marker([pickup.lat,pickup.lng],{icon:mkPickup()}).addTo(map)
      .bindTooltip('<span class="lbl" style="background:#1F8A82">📍 '+(pickup.nama||'Jemput')+'</span>',{permanent:true,direction:'top',offset:[0,-30]});
    bounds.push([pickup.lat,pickup.lng]);
  }
  if(dest && dest.lat && dest.lng){
    L.marker([dest.lat,dest.lng],{icon:mkDest()}).addTo(map)
      .bindTooltip('<span class="lbl" style="background:#F26B4B">🏁 '+(dest.nama||'Tujuan')+'</span>',{permanent:true,direction:'top',offset:[0,-30]});
    bounds.push([dest.lat,dest.lng]);
  }
  if(hasRoute){
    var midLat=(pickup.lat+dest.lat)/2+0.0006;
    var midLng=(pickup.lng+dest.lng)/2-0.0004;
    var pts=[[pickup.lat,pickup.lng],[midLat,midLng],[dest.lat,dest.lng]];
    L.polyline(pts,{color:'#1F8A82',weight:8,opacity:.25,lineCap:'round'}).addTo(map);
    L.polyline(pts,{color:'#1F8A82',weight:4,opacity:.9,dashArray:'8,5',lineCap:'round'}).addTo(map);
    L.marker([dvLat,dvLng],{icon:mkDriver()}).addTo(map)
      .bindTooltip('<span class="lbl" style="background:#166B65">🛵 Driver</span>',{permanent:true,direction:'bottom',offset:[0,10]});
    bounds.push([dvLat,dvLng]);
  }
  if(nearby && nearby.length>0){
    for(var i=0;i<nearby.length;i++){
      var d=nearby[i];
      if(d.lat && d.lng){
        var m=L.marker([d.lat,d.lng],{icon:mkNearby()}).addTo(map);
        if(d.nama)m.bindTooltip('<span class="lbl" style="background:#475569">'+(d.nama.split(' ')[0])+'</span>',{permanent:false,direction:'top'});
        bounds.push([d.lat,d.lng]);
      }
    }
  }
  if(bounds.length>1) map.fitBounds(bounds,{padding:[50,50],maxZoom:16});
  else if(bounds.length===1) map.setView(bounds[0],15);
}

var link=document.createElement('link');
link.rel='stylesheet';
link.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
document.head.appendChild(link);

var s=document.createElement('script');
s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
s.onload=initMap;
s.onerror=showOffline;
document.body.appendChild(s);
</script>
</body>
</html>`;
  }, [pickup, destination, driverLocation, userLocation, safeNearby, safeStatus, safeInteractive]);

  return (
    <View style={[styles.container, { height: safeHeight }]}>
      {Platform.OS === 'web' ? (
        <iframe
          srcDoc={htmlContent}
          style={{ width: '100%', height: '100%', border: 'none', borderRadius: RADIUS.lg }}
          title="PusJek Map"
        />
      ) : (
        <WebView
          originWhitelist={['*']}
          source={{ html: htmlContent }}
          style={styles.webview}
          scrollEnabled={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          mixedContentMode="always"
          allowFileAccess={true}
          allowUniversalAccessFromFileURLs={true}
          onError={(e) => console.warn('Map WebView error:', e.nativeEvent)}
        />
      )}

      {safeOverlay && (
        <View style={styles.badgeOverlay}>
          <Text style={styles.badgeOverlayText}>
            {pickup && destination
              ? '🟢 Jemput ➔ 🔴 Tujuan Terpetakan'
              : '🔵 Peta Lokasi Kamu & Driver Aktif'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  webview: { flex: 1, backgroundColor: 'transparent' },
  badgeOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(18, 37, 74, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  badgeOverlayText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
});
