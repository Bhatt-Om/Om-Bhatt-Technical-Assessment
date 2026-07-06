import presetService from "../services/preset.service.js";

class PresetController {

  // GET /api/presets
  async getPresets(req, res, next) {
    try {
      const presets = await presetService.getPresets();

      return res.status(200).json({
        success: true,
        message: "Presets fetched successfully",
        data: presets,
      });
    } catch (error) {
      next(error);
    }
  }

}

export default new PresetController();