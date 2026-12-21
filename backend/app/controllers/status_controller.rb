class StatusController < ActionController::API
  LOCK = Mutex.new
  FILE = File.join(ENV.fetch('STATUSLAB_DATA_DIR', File.expand_path('../../data', __dir__)), 'config.json')
  DEFAULT = { 'code' => 200, 'delay_ms' => 0 }.freeze

  def show
    response.headers['Cache-Control'] = 'no-store'
    render json: settings
  end

  def update
    token = ENV['STATUSLAB_WRITE_TOKEN']
    if token.present? && !ActiveSupport::SecurityUtils.secure_compare(request.headers['Authorization'].to_s, "Bearer #{token}")
      return render json: { error: 'Write token required' }, status: :unauthorized
    end
    code = Integer(params[:code].to_s, exception: false)
    delay = Integer(params[:delay_ms].to_s, exception: false)
    unless code && (200..599).cover?(code) && delay && (0..30000).cover?(delay)
      return render json: { error: 'Use a status from 200 to 599 and a delay from 0 to 30000 ms.' }, status: :unprocessable_entity
    end
    value = { 'code' => code, 'delay_ms' => delay }
    LOCK.synchronize do
      FileUtils.mkdir_p(File.dirname(FILE))
      temp = "#{FILE}.#{Process.pid}.tmp"
      File.write(temp, JSON.generate(value))
      File.rename(temp, FILE)
    end
    render json: value
  end

  def probe
    value = settings
    sleep(value['delay_ms'] / 1000.0) if value['delay_ms'] > 0
    respond_with_code(value['code'])
  end

  def fixed
    code = Integer(params[:code].to_s, exception: false)
    return render json: { error: 'Invalid status' }, status: :bad_request unless code && (200..599).cover?(code)
    respond_with_code(code)
  end

  private

  def settings
    LOCK.synchronize { File.exist?(FILE) ? JSON.parse(File.read(FILE)) : DEFAULT.dup }
  end

  def respond_with_code(code)
    response.headers['Cache-Control'] = 'no-store'
    response.headers['X-StatusLab-Code'] = code.to_s
    if [204, 205, 304].include?(code) || request.head?
      head code
    else
      render json: { status: code, message: Rack::Utils::HTTP_STATUS_CODES[code] || 'Custom status', timestamp: Time.now.utc.iso8601 }, status: code
    end
  end
end
