// Title filters shared by the shop modules: shops file accessories and
// portable drives next to the parts we track.

/** Names a GPU chip (RTX, GTX, GT, RX, Radeon, Arc) or says it's a graphics card. */
const GPU_TITLE = /\b(rtx|gtx|geforce|gt\s?-?\d{3,4}|rx\s?-?\d{3,4}|radeon|arc\s?(pro\s?)?[ab]\d{2,3}|graphics card|video card)/i;
/** Things filed with GPUs that aren't one: holders, risers, docks, cases, whole PCs. */
const NOT_A_GPU = /\b(holder|stand|riser|cable|bracket|adapter|dock|case|support|desktop pc|gaming pc|laptop|notebook|mini pc)\b/i;

/** @param {string} title */
export const isGpu = (title) => GPU_TITLE.test(title) && !NOT_A_GPU.test(title);

/** External, portable and USB drives are filed next to internal SSDs. */
export const isPortable = (title) => /\bexternal\b|\bportable\b|\busb\b/i.test(title);
