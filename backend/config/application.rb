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
    config.secret_key_base = ENV.fetch('SECRET_KEY_BASE', 'statuslab-local-testing-only-' * 4)
    config.hosts.clear
    config.eager_load = false
  end
end
