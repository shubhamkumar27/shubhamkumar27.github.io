// Run on the Air only: swift tools/crop_top.swift <in.png> <out.png> <fraction of the height to keep, from the top>
// sips crops from the centre and can cut a head. This tool keeps the top.
import CoreImage
import Foundation
let a = CommandLine.arguments
guard a.count == 4, let keep = Double(a[3]), let img = CIImage(contentsOf: URL(fileURLWithPath: a[1])) else { print("usage: crop_top.swift <in.png> <out.png> <fraction>"); exit(2) }
let e = img.extent, h = (e.height * keep).rounded()
let out = img.cropped(to: CGRect(x: e.minX, y: e.maxY - h, width: e.width, height: h)).transformed(by: CGAffineTransform(translationX: -e.minX, y: -(e.maxY - h)))
try CIContext().writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
