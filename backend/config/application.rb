require_relative 'boot'
require 'rails'
require 'action_controller/railtie'
require 'json'
require 'fileutils'
Bundler.require(*Rails.groups)

module StatusLab
  class Application < Rails::Application
    config.load_defaults 8.0
    config.api_only = true
    if Rails.env.production?
      config.secret_key_base = ENV.fetch('SECRET_KEY_BASE')
      raise 'STATUSLAB_WRITE_TOKEN must be set in production' if ENV['STATUSLAB_WRITE_TOKEN'].to_s.empty?
    else
      config.secret_key_base = ENV.fetch('SECRET_KEY_BASE', 'statuslab-local-testing-only-' * 4)
    end
    config.hosts.clear
    config.eager_load = Rails.env.production?
  end
end
