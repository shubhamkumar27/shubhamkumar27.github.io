// Run on the Air only: swift tools/make_cutout.swift <photo> <out.png>
// It lifts the person out of the background (Vision, macOS 14 or later) and writes a PNG with a clear background.
import Vision
import CoreImage

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: make_cutout.swift <photo> <out.png>"); exit(2) }
guard let image = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else { print("cannot read the photo"); exit(1) }
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { print("no subject found"); exit(1) }
let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: args[2]),
                                       format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("wrote \(args[2])")
