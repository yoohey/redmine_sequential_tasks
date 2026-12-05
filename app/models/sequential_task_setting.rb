class SequentialTaskSetting < ActiveRecord::Base
  validates :bar_style, inclusion: { in: RedmineSequentialTasks::BarStyle::STYLES }
  RedmineSequentialTasks::BarStyle::BAMBOO.each do |column, values|
    validates column, inclusion: { in: values }
  end

  belongs_to :tracker
  has_many :steps, -> { order(:position) }, class_name: 'SequentialTaskStep', foreign_key: 'sequential_task_setting_id', dependent: :destroy

  validates :tracker_id, presence: true, uniqueness: true
end
