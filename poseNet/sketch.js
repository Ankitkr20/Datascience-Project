let capture;
let posenet;

function setup() {
  createCanvas(800, 600);
  capture = createCapture(VIDEO);
  capture.size(800, 600);
  capture.hide();
  posenet = ml5.poseNet(capture, modelLoaded);
  posenet.on('pose', receivedPoses);
}

function receivedPoses(poses) {
  console.log(poses);
}

function modelLoaded() {
  console.log('Model has loaded');
}

function draw() {
  image(capture, 0, 0, 800, 600);
}
