// Run on the Air only: swift tools/make_cutout.swift <photo> <out.png> [shrink] [soften]
// It lifts the person out of the background (Vision, macOS 14 or later) and writes a PNG with a clear background.
// The mask of Vision leaves a thin rim of background at the edge. So the tool makes the mask a little smaller (shrink)
// and makes its edge soft (soften). Both values are in pixels of a photo with a long side of 2000; defaults 1.5 and 1.
import Vision
import CoreImage

let args = CommandLine.arguments
guard args.count >= 3 else { print("usage: make_cutout.swift <photo> <out.png> [shrink] [soften]"); exit(2) }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else { print("cannot read the photo"); exit(1) }
let shrink = args.count > 3 ? Double(args[3]) ?? 1.5 : 1.5, soften = args.count > 4 ? Double(args[4]) ?? 1 : 1
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { print("no subject found"); exit(1) }
let buffer = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)

// The box around the subject, read from the mask (each 4th pixel is enough).
CVPixelBufferLockBaseAddress(buffer, .readOnly)
let w = CVPixelBufferGetWidth(buffer), h = CVPixelBufferGetHeight(buffer), row = CVPixelBufferGetBytesPerRow(buffer)
let base = CVPixelBufferGetBaseAddress(buffer)!
var x0 = w, x1 = 0, y0 = h, y1 = 0
for y in stride(from: 0, to: h, by: 4) {
  let line = (base + y * row).assumingMemoryBound(to: Float32.self)
  for x in stride(from: 0, to: w, by: 4) where line[x] > 0.5 { if x < x0 { x0 = x }; if x > x1 { x1 = x }; if y < y0 { y0 = y }; if y > y1 { y1 = y } }
}
CVPixelBufferUnlockBaseAddress(buffer, .readOnly)
guard x1 > x0, y1 > y0 else { print("no subject found"); exit(1) }

let e = image.extent, unit = Double(max(e.width, e.height)) / 2000
var mask = CIImage(cvPixelBuffer: buffer)
mask = mask.transformed(by: CGAffineTransform(scaleX: e.width / mask.extent.width, y: e.height / mask.extent.height))
if shrink > 0 { mask = mask.applyingFilter("CIMorphologyMinimum", parameters: ["inputRadius": shrink * unit]) }
if soften > 0 { mask = mask.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: ["inputRadius": soften * unit]) }
let cut = image.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": CIImage.empty(), "inputMaskImage": mask.cropped(to: e)])
let pad = 6.0, sx = Double(e.width) / Double(w), sy = Double(e.height) / Double(h)
let box = CGRect(x: Double(x0) * sx - pad, y: Double(h - y1) * sy - pad, width: Double(x1 - x0) * sx + 2 * pad, height: Double(y1 - y0) * sy + 2 * pad).intersection(e).integral
let out = cut.cropped(to: box).transformed(by: CGAffineTransform(translationX: -box.minX, y: -box.minY))
try CIContext().writePNGRepresentation(of: out, to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("wrote \(args[2])")
