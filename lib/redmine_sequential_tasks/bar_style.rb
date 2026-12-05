# frozen_string_literal: true

module RedmineSequentialTasks
  # How the stage bars look on the timeline; each tracker has its own (column bar_style of its setting):
  #   bold   - filled with the stage color, white text (the first look)
  #   subtle - a pale fill with an edge in the stage color, dark text
  #   light  - a nearly white chip with a gray border and an edge in the stage color
  #   bamboo - a stem of bamboo with a node at each stage boundary, with three choices of its own (BAMBOO)
  module BarStyle
    STYLES = %w[bold subtle light bamboo].freeze
    DEFAULT = 'bold'

    # The choices of the bamboo look: column => [values], the first is the default.
    #   base - the stage colors / bamboo green
    #   done - finished stages: dry bamboo / bamboo charcoal / the stage color, muted
    #   top  - the last stage: no special end / a kadomatsu cut / a bamboo shoot (while it is not finished)
    BAMBOO = {
      'bamboo_base' => %w[stage green],
      'bamboo_done' => %w[dry char plain],
      'bamboo_top' => %w[none kadomatsu shoot]
    }.freeze

    # The class of each bamboo choice; the defaults (stage colors, plain, none) have none
    BAMBOO_CLASSES = { 'green' => 'sq-bb-green', 'dry' => 'sq-bb-dry', 'char' => 'sq-bb-char',
                       'kadomatsu' => 'sq-bb-kado', 'shoot' => 'sq-bb-shoot' }.freeze

    module_function

    # The bamboo look is kept back for now (still being refined): it cannot be chosen, and a tracker set to it shows the
    # default look, unless the environment variable SEQUENTIAL_TASKS_BAMBOO is 1 (to look at it while working on it)
    def bamboo_enabled?
      ENV['SEQUENTIAL_TASKS_BAMBOO'] == '1'
    end

    # The styles that can be chosen in the tracker settings
    def choosable
      bamboo_enabled? ? STYLES : STYLES - ['bamboo']
    end

    # The value if it is a style that can be used now, else the default
    def normalize(value)
      choosable.include?(value.to_s) ? value.to_s : DEFAULT
    end

    # A bamboo choice if it is a known value of that column, else its default
    def normalize_bamboo(column, value)
      values = BAMBOO.fetch(column)
      values.include?(value.to_s) ? value.to_s : values.first
    end

    def bamboo?(setting)
      setting.respond_to?(:bar_style) && normalize(setting.bar_style) == 'bamboo'
    end

    # The classes for a row / bar box of a tracker: "sq-style-<style>", and for bamboo the classes of its choices.
    # A tracker without a setting gets the default look.
    def css_classes(setting)
      style = setting.respond_to?(:bar_style) ? normalize(setting.bar_style) : DEFAULT
      return "sq-style-#{style}" unless style == 'bamboo'

      chosen = BAMBOO.keys.map { |column| BAMBOO_CLASSES[normalize_bamboo(column, setting[column])] }
      (['sq-style-bamboo'] + chosen.compact).join(' ')
    end

    # The extra classes of the bars of a bamboo row on the timeline, by stage id (each starts with a space):
    # sq-bar-top on the last stage (the top of the stem), and where days off leave a gap between two stages
    # (the next one starts later than the day after this one ends), sq-cut-r on this one and sq-cut-l on the next,
    # so the stem is drawn cut there. Stages of zero days (no bar) and stages without a plan are left out.
    def bamboo_marks(stages)
      bars = stages.reject { |s| s.respond_to?(:zero_day) && s.zero_day }.select { |s| s.planned_start_date && s.planned_end_date }
      marks = Hash.new { |h, k| h[k] = +'' }
      bars.each_cons(2) do |a, b|
        next unless b.planned_start_date > a.planned_end_date + 1

        marks[a.id] << ' sq-cut-r'
        marks[b.id] << ' sq-cut-l'
      end
      marks[bars.last.id] << ' sq-bar-top' if bars.any?
      marks.default_proc = nil
      marks
    end
  end
end
