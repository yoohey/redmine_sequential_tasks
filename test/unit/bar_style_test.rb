# frozen_string_literal: true

require File.expand_path('../../../../../test/test_helper', __FILE__)

# The classes of the bar looks, and the marks of a bamboo stem (its top, and the cuts where days off leave a gap).
class BarStyleTest < ActiveSupport::TestCase
  # The bamboo look is kept back behind SEQUENTIAL_TASKS_BAMBOO; these tests are about it, so it is switched on here
  def with_bamboo_switch(value)
    was = ENV['SEQUENTIAL_TASKS_BAMBOO']
    ENV['SEQUENTIAL_TASKS_BAMBOO'] = value
    yield
  ensure
    ENV['SEQUENTIAL_TASKS_BAMBOO'] = was
  end

  def before_setup
    super
    @bamboo_switch_was = ENV['SEQUENTIAL_TASKS_BAMBOO']
    ENV['SEQUENTIAL_TASKS_BAMBOO'] = '1'
  end

  def after_teardown
    ENV['SEQUENTIAL_TASKS_BAMBOO'] = @bamboo_switch_was
    super
  end

  Style = RedmineSequentialTasks::BarStyle
  Stage = Struct.new(:id, :planned_start_date, :planned_end_date, :zero_day)

  def setting(attrs = {})
    SequentialTaskSetting.new({ tracker_id: 1 }.merge(attrs))
  end

  def test_the_bamboo_look_is_kept_back_without_the_switch
    with_bamboo_switch(nil) do
      assert_not_includes Style.choosable, 'bamboo'
      assert_equal 'bold', Style.normalize('bamboo')
      assert_equal 'sq-style-bold', Style.css_classes(setting(bar_style: 'bamboo')), 'a tracker set to bamboo shows the default look'
      assert_not Style.bamboo?(setting(bar_style: 'bamboo'))
    end
  end

  def test_a_look_other_than_bamboo_is_one_class
    assert_equal 'sq-style-subtle', Style.css_classes(setting(bar_style: 'subtle'))
    assert_equal 'sq-style-bold', Style.css_classes(nil), 'a tracker without a setting gets the default look'
  end

  def test_bamboo_with_the_defaults_marks_only_the_dry_finished_stages
    assert_equal 'sq-style-bamboo sq-bb-dry', Style.css_classes(setting(bar_style: 'bamboo'))
  end

  def test_bamboo_carries_a_class_for_each_choice_that_is_not_a_default
    s = setting(bar_style: 'bamboo', bamboo_base: 'green', bamboo_done: 'char', bamboo_top: 'kadomatsu')
    assert_equal 'sq-style-bamboo sq-bb-green sq-bb-char sq-bb-kado', Style.css_classes(s)
    s = setting(bar_style: 'bamboo', bamboo_base: 'stage', bamboo_done: 'plain', bamboo_top: 'shoot')
    assert_equal 'sq-style-bamboo sq-bb-shoot', Style.css_classes(s)
  end

  def test_unknown_bamboo_choices_fall_back_to_their_defaults
    assert_equal 'stage', Style.normalize_bamboo('bamboo_base', 'purple')
    assert_equal 'dry', Style.normalize_bamboo('bamboo_done', nil)
    assert_equal 'none', Style.normalize_bamboo('bamboo_top', '<script>')
    assert_equal 'char', Style.normalize_bamboo('bamboo_done', 'char')
  end

  def test_the_setting_refuses_unknown_bamboo_choices
    assert setting(bar_style: 'bamboo').valid?
    assert_not setting(bar_style: 'bamboo', bamboo_top: 'pine').valid?
  end

  def test_the_last_stage_is_the_top_of_the_stem
    stages = [Stage.new(1, Date.new(2026, 11, 2), Date.new(2026, 11, 3)), Stage.new(2, Date.new(2026, 11, 4), Date.new(2026, 11, 5))]
    assert_equal({ 2 => ' sq-bar-top' }, Style.bamboo_marks(stages))
  end

  def test_days_off_between_two_stages_cut_the_stem_on_both_sides
    friday = Date.new(2026, 11, 6)
    stages = [Stage.new(1, friday - 1, friday), Stage.new(2, friday + 3, friday + 4), Stage.new(3, friday + 5, friday + 5)]
    marks = Style.bamboo_marks(stages)
    assert_equal ' sq-cut-r', marks[1]
    assert_equal ' sq-cut-l', marks[2]
    assert_equal ' sq-bar-top', marks[3]
  end

  def test_a_stage_of_zero_days_or_without_a_plan_has_no_bar_and_no_mark
    stages = [Stage.new(1, nil, nil, true), Stage.new(2, Date.new(2026, 11, 2), Date.new(2026, 11, 3)), Stage.new(3, nil, nil)]
    assert_equal({ 2 => ' sq-bar-top' }, Style.bamboo_marks(stages))
    assert_equal({}, Style.bamboo_marks([]))
  end
end
