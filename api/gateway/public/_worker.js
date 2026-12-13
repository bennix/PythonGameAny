// Route to the existing class service within Cloudflare. No credentials or database here.
export default {
  fetch(request, env) {
    return env.CLASS_API.fetch(request)
  }
}
