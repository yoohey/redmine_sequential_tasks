# frozen_string_literal: true

# The bamboo look of the stage bars (bar_style "bamboo") has three choices of its own, per tracker:
# the base color, how finished stages look, and the top of the stem (the last stage).
class AddBambooOptionsToSequentialTaskSettings < ActiveRecord::Migration[7.2]
  def change
    add_column :sequential_task_settings, :bamboo_base, :string, null: false, default: 'stage'
    add_column :sequential_task_settings, :bamboo_done, :string, null: false, default: 'dry'
    add_column :sequential_task_settings, :bamboo_top, :string, null: false, default: 'none'
  end
end
