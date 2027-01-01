// Run on the Air only: swift tools/prep_photo.swift <photo> <out.jpg> <longest side in px>
// It turns the photo upright (EXIF orientation), makes it small and writes a new JPEG with no metadata of the original.
import CoreImage
import Foundation

let args = CommandLine.arguments
guard args.count == 4, let side = Double(args[3]) else { print("usage: prep_photo.swift <photo> <out.jpg> <px>"); exit(2) }
guard var image = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else { print("cannot read the photo"); exit(1) }
let scale = min(1, side / Double(max(image.extent.width, image.extent.height)))
image = image.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
image = image.settingProperties([:])
try CIContext().writeJPEGRepresentation(of: image, to: URL(fileURLWithPath: args[2]), colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!,
                                        options: [CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String): 0.82])
