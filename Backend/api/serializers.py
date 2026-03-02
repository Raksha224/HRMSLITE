from rest_framework import serializers
from .models import Employee, Attendance

class EmployeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Employee
        fields = '__all__'

class AttendanceSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_id = serializers.CharField(source='employee.employee_id')

    class Meta:
        model = Attendance
        fields = ['id', 'employee_id', 'full_name', 'date', 'status', 'created_at']

    def _get_employee(self, employee_data):
        return Employee.objects.get(employee_id=employee_data['employee_id'])

    def create(self, validated_data):
        employee_data = validated_data.pop('employee')
        employee = self._get_employee(employee_data)
        attendance, _ = Attendance.objects.update_or_create(
            employee=employee,
            date=validated_data['date'],
            defaults={'status': validated_data['status']}
        )
        return attendance

    def update(self, instance, validated_data):
        employee_data = validated_data.pop('employee', None)
        if employee_data:
            instance.employee = self._get_employee(employee_data)
        instance.status = validated_data.get('status', instance.status)
        instance.date = validated_data.get('date', instance.date)
        instance.save()
        return instance
