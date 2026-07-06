class ApiResponse {

  static success(
    res,
    data = null,
    message = "Success",
    statusCode = 200,
    meta = null
  ) {

    const response = {
      success: true,
      message,
      data,
    };

    if (meta) {
      response.meta = meta;
    }
    return res.status(statusCode).json(response);
  }

}

export default ApiResponse;