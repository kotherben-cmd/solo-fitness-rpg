/**
 * Self-contained page that runs MediaPipe Pose Landmarker (on-device, WASM/GPU) on the front camera
 * inside a WebView and posts the 13 keypoints we need to React Native at ~15-30 fps.
 * The video never leaves the phone. Versions are pinned.
 */
export const POSE_HTML = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#05070F;height:100%;overflow:hidden}
#wrap{position:relative;width:100vw;height:100vh}video,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}
#msg{position:absolute;color:#7F93B8;font:14px sans-serif;top:45%;width:100%;text-align:center}</style></head>
<body><div id="wrap"><video id="v" playsinline muted autoplay></video><canvas id="c"></canvas><div id="msg">Lade Pose-Erkennung ...</div></div>
<script type="module">
import {PoseLandmarker, FilesetResolver} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
const post = (o) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o));
const NAMES = {0:'nose',11:'left_shoulder',12:'right_shoulder',13:'left_elbow',14:'right_elbow',15:'left_wrist',16:'right_wrist',23:'left_hip',24:'right_hip',25:'left_knee',26:'right_knee',27:'left_ankle',28:'right_ankle'};
const BONES = [[11,13],[13,15],[12,14],[14,16],[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
try {
  const fileset = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
  const landmarker = await PoseLandmarker.createFromOptions(fileset, {
    baseOptions: {modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task", delegate: "GPU"},
    runningMode: "VIDEO", numPoses: 1
  });
  const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user", width:{ideal:1280}, height:{ideal:720}}, audio:false});
  const v = document.getElementById('v'); v.srcObject = stream; await v.play();
  const c = document.getElementById('c'); const ctx = c.getContext('2d');
  document.getElementById('msg').remove(); post({type:'ready'});
  let last = -1;
  const loop = () => {
    if (v.currentTime !== last && v.videoWidth) {
      last = v.currentTime;
      if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
      const res = landmarker.detectForVideo(v, performance.now());
      ctx.clearRect(0,0,c.width,c.height);
      const lm = res.landmarks && res.landmarks[0];
      if (lm) {
        ctx.strokeStyle = '#5CE1FF'; ctx.lineWidth = Math.max(3, c.width / 200); ctx.lineCap = 'round'; ctx.shadowColor = '#22B8FF'; ctx.shadowBlur = 8;
        for (const [a,b] of BONES) { ctx.beginPath(); ctx.moveTo(lm[a].x*c.width, lm[a].y*c.height); ctx.lineTo(lm[b].x*c.width, lm[b].y*c.height); ctx.stroke(); }
        const frame = {};
        for (const i in NAMES) frame[NAMES[i]] = {x: lm[i].x*c.width, y: lm[i].y*c.height, score: lm[i].visibility ?? 0};
        post({type:'pose', t: Date.now(), frame});
      }
    }
    requestAnimationFrame(loop);
  };
  loop();
} catch (e) { post({type:'error', message: String(e && e.message || e)}); }
</script></body></html>`;
