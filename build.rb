require 'erb'
require 'fileutils'
require_relative 'content'

class SiteBuilder
  def initialize(root)
    @root = root
  end

  def render_fragment(name)
    ERB.new(File.read(File.join(@root, 'views', name), encoding: 'UTF-8')).result(binding)
  end

  def build
    Dir.glob(File.join(@root, 'views/pages/**/*.html.erb')).sort.each do |source|
      relative = source.delete_prefix(File.join(@root, 'views/pages/')).delete_suffix('.erb')
      destination = File.join(@root, ".", relative)
      FileUtils.mkdir_p(File.dirname(destination))
      File.write(destination, render_fragment("pages/#{relative}.erb"), encoding: 'UTF-8')
    end
  end
end

SiteBuilder.new(__dir__).build if $PROGRAM_NAME == __FILE__

# Site créé par RZD Informatique — © 2026
