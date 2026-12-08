/**
 * The ComfyUI API graph `tools/comfy-run.mjs` posts, by checkpoint family. Pure.
 *
 * Flux dev (the all-in-one fp8 checkpoint) is guidance-distilled: cfg stays 1 and the strength goes through FluxGuidance,
 * so the negative prompt has no effect — the prompt itself has to say what not to draw. Anything else gets the plain
 * SDXL graph. The SaveImage node is always id 7.
 */
export const isFlux = ckpt => /flux/i.test(ckpt);

export function graphFor(ckpt, prompt, negative, seed) {
  const flux = isFlux(ckpt);
  const [width, height] = flux ? [1024, 1024] : [832, 1216];
  const graph = {
    1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: ckpt } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['1', 1] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: negative, clip: ['1', 1] } },
    4: { class_type: flux ? 'EmptySD3LatentImage' : 'EmptyLatentImage', inputs: { width, height, batch_size: 1 } },
    5: { class_type: 'KSampler', inputs: { seed, steps: flux ? 24 : 28, cfg: flux ? 1 : 6,
      sampler_name: flux ? 'euler' : 'euler_ancestral', scheduler: flux ? 'simple' : 'normal', denoise: 1,
      model: ['1', 0], positive: [flux ? '8' : '2', 0], negative: ['3', 0], latent_image: ['4', 0] } },
    6: { class_type: 'VAEDecode', inputs: { samples: ['5', 0], vae: ['1', 2] } },
    7: { class_type: 'SaveImage', inputs: { filename_prefix: 'sr3e_art', images: ['6', 0] } },
  };
  if (flux) graph[8] = { class_type: 'FluxGuidance', inputs: { conditioning: ['2', 0], guidance: 3.5 } };
  return graph;
}
