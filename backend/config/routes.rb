Rails.application.routes.draw do
  get '/api/config', to: 'status#show'
  put '/api/config', to: 'status#update'
end
