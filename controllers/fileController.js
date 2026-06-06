const path = require('path')
const { asyncHandler } = require('../middleware/errorHandler')

class FileController {
  upload = asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: '未选择文件' })
    }

    res.status(201).json({
      file_name: req.file.originalname,
      file_path: `/uploads/${req.file.filename}`,
      mime_type: req.file.mimetype,
      file_size: req.file.size,
    })
  })

  download = asyncHandler(async (req, res) => {
    const filename = req.params.filename
    const filePath = path.join(__dirname, '..', 'uploads', filename)
    res.download(filePath)
  })
}

module.exports = new FileController()
