import { HttpClient, httpResource } from '@angular/common/http';
import { Component, input, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

interface User {
  userId: string;
  name: string;
}

@Component({
  selector: 'app-user-card',
  template: `
    @if (userResource.isLoading()) {
      <p>Loading user data...</p>
    } @else if (userResource.error()) {
      <p><em>There was an error. couldn't load uer info</em></p>
    } @else if (userResource.hasValue()) {
      <p>{{ userResource.value().name }}</p>
    }
    <h3>Example using httpResource</h3>
    @if (httpUserResource.isLoading() && httpUserResource.status() !== 'reloading') {
      <p>Loading user data...</p>
    } @else if (httpUserResource.error()) {
      <p>It no good man! Servers are down!</p>
    } @else if (httpUserResource.hasValue()) {
      <p>{{ httpUserResource.value().name }}</p>
    }
  `,
})
export class UserCard {
  public userId = input.required<string>();

  private http = inject(HttpClient);

  protected userResource = rxResource({
    params: () => this.userId(),
    stream: ({ params: id }) => this.http.get<User>(`/api/users/${id}`),
  });

  protected httpUserResource = httpResource<User>(() => `/api/users/${this.userId()}`);
}
