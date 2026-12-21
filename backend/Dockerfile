FROM ruby:3.3-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends build-essential libyaml-dev && rm -rf /var/lib/apt/lists/*
ENV RAILS_ENV=production BUNDLE_WITHOUT=development:test BUNDLE_PATH=/usr/local/bundle STATUSLAB_DATA_DIR=/data
COPY Gemfile Gemfile.lock ./
RUN bundle install
COPY . .
RUN useradd --create-home app && mkdir -p /data /app/log /app/tmp && chown -R app:app /data /app
USER app
EXPOSE 3001
CMD ["bundle","exec","ruby","bin/rails","server","-b","0.0.0.0","-p","3001"]
