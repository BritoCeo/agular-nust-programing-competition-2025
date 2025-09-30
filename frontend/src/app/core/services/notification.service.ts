import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarRef, SimpleSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  timestamp: Date;
  read: boolean;
  action?: NotificationAction;
}

export interface NotificationAction {
  label: string;
  callback: () => void;
}

export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  SYSTEM = 'system'
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications: Notification[] = [];
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.checkNotificationPermission();
  }

  // Show toast notification
  showToast(
    message: string, 
    type: NotificationType = NotificationType.INFO, 
    duration: number = 5000,
    action?: string
  ): MatSnackBarRef<SimpleSnackBar> {
    const panelClass = this.getPanelClass(type);
    
    return this.snackBar.open(message, action || 'Dismiss', {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [panelClass, 'notification-toast']
    });
  }

  // Add persistent notification
  addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): string {
    const id = this.generateId();
    const newNotification: Notification = {
      ...notification,
      id,
      timestamp: new Date(),
      read: false
    };

    this.notifications.unshift(newNotification);
    this.updateNotifications();
    this.updateUnreadCount();

    // Show toast for immediate feedback
    this.showToast(notification.message, notification.type);

    return id;
  }

  // Mark notification as read
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      notification.read = true;
      this.updateNotifications();
      this.updateUnreadCount();
    }
  }

  // Mark all notifications as read
  markAllAsRead(): void {
    this.notifications.forEach(notification => {
      notification.read = true;
    });
    this.updateNotifications();
    this.updateUnreadCount();
  }

  // Remove notification
  removeNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.updateNotifications();
    this.updateUnreadCount();
  }

  // Clear all notifications
  clearAllNotifications(): void {
    this.notifications = [];
    this.updateNotifications();
    this.updateUnreadCount();
  }

  // Get all notifications
  getNotifications(): Notification[] {
    return [...this.notifications];
  }

  // Get unread notifications
  getUnreadNotifications(): Notification[] {
    return this.notifications.filter(n => !n.read);
  }

  // Get unread count
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  // System notifications
  showSystemUpdate(): void {
    this.addNotification({
      title: 'System Update',
      message: 'A new system update is available. Please refresh your browser.',
      type: NotificationType.SYSTEM,
      action: {
        label: 'Refresh',
        callback: () => window.location.reload()
      }
    });
  }

  showNewAppointment(patientName: string, appointmentTime: string): void {
    this.addNotification({
      title: 'New Appointment',
      message: `Appointment scheduled for ${patientName} at ${appointmentTime}`,
      type: NotificationType.INFO
    });
  }

  showDiagnosisComplete(patientName: string, diagnosis: string): void {
    this.addNotification({
      title: 'Diagnosis Complete',
      message: `Diagnosis completed for ${patientName}: ${diagnosis}`,
      type: NotificationType.SUCCESS
    });
  }

  showTreatmentPrescribed(patientName: string, treatment: string): void {
    this.addNotification({
      title: 'Treatment Prescribed',
      message: `Treatment prescribed for ${patientName}: ${treatment}`,
      type: NotificationType.SUCCESS
    });
  }

  showSystemAlert(message: string): void {
    this.addNotification({
      title: 'System Alert',
      message,
      type: NotificationType.WARNING
    });
  }

  showError(message: string): void {
    this.addNotification({
      title: 'Error',
      message,
      type: NotificationType.ERROR
    });
  }

  // Push notification support
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  async showPushNotification(title: string, options?: NotificationOptions): Promise<void> {
    const hasPermission = await this.requestNotificationPermission();
    
    if (hasPermission) {
      const notification = new Notification(title, {
        icon: '/assets/icons/icon-192x192.png',
        badge: '/assets/icons/icon-72x72.png',
        ...options
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }

  private updateNotifications(): void {
    this.notificationsSubject.next([...this.notifications]);
  }

  private updateUnreadCount(): void {
    const unreadCount = this.getUnreadCount();
    this.unreadCountSubject.next(unreadCount);
  }

  private getPanelClass(type: NotificationType): string {
    switch (type) {
      case NotificationType.SUCCESS:
        return 'notification-success';
      case NotificationType.WARNING:
        return 'notification-warning';
      case NotificationType.ERROR:
        return 'notification-error';
      case NotificationType.SYSTEM:
        return 'notification-system';
      default:
        return 'notification-info';
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private checkNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      // Auto-request permission on first visit
      this.requestNotificationPermission();
    }
  }
}
