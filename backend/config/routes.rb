Rails.application.routes.draw do
  get '/api/config', to: 'status#show'
  put '/api/config', to: 'status#update'
  match '/probe', to: 'status#probe', via: :all
  match '/status/:code', to: 'status#fixed', via: :all
end
